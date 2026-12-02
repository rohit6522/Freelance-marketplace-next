import Gig from "../models/Gig.js";
import Category from "../models/Category.js";
import FreelancerProfile from "../models/FreelancerProfile.js";
import { GIG_STATUS, SELLER_TIERS } from "../utils/constants.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { findDidYouMean } from "../utils/levenshtein.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import { attachSellerInfo } from "./sellerService.js";

const isObjectId = (value) => /^[a-f\d]{24}$/i.test(value);
const VALID_TIERS = Object.values(SELLER_TIERS);

const buildSort = (sort, hasText) => {
  switch (sort) {
    case "newest":
      return { createdAt: -1, _id: -1 };
    case "price_asc":
      return { startingPrice: 1, _id: 1 };
    case "price_desc":
      return { startingPrice: -1, _id: 1 };
    case "rating":
      return { ratingAverage: -1, ratingCount: -1, _id: 1 };
    default: // relevance
      return hasText
        ? { score: { $meta: "textScore" }, ratingAverage: -1, _id: 1 }
        : { ratingAverage: -1, ratingCount: -1, createdAt: -1, _id: 1 };
  }
};

export const searchGigs = async (params = {}) => {
  const { q, category, tags, minPrice, maxPrice, rating, delivery, experience, tier, sort = "relevance" } = params;
  const { page, limit, skip } = getPagination(params);
  const empty = { gigs: [], pagination: buildMeta(0, page, limit) };

  const filter = { status: GIG_STATUS.PUBLISHED };

  if (q) filter.$text = { $search: q };

  // category: ek ya zyada slugs/ids comma se alag kiye hue ("graphics-design,web-development")
  if (category) {
    const items = category.split(",").map((c) => c.trim().toLowerCase()).filter(Boolean).slice(0, 8);
    const ids = items.filter(isObjectId);
    const slugs = items.filter((c) => !isObjectId(c));

    const found = await Category.find({
      isActive: true,
      $or: [{ _id: { $in: ids } }, { slug: { $in: slugs } }],
    })
      .select("_id")
      .lean();

    if (!found.length) return empty;
    filter.category = { $in: found.map((c) => c._id) };
  }

  if (tags) {
    const list = tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 10);
    if (list.length) {
      filter.tags = { $in: list.map((t) => new RegExp(`^${escapeRegex(t)}$`, "i")) };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.startingPrice = {};
    if (minPrice !== undefined) filter.startingPrice.$gte = minPrice;
    if (maxPrice !== undefined) filter.startingPrice.$lte = maxPrice;
  }

  if (rating !== undefined) filter.ratingAverage = { $gte: rating };

  // "Up to N days": gig ka sabse tez package N din ke andar ho
  if (delivery !== undefined) filter.minDeliveryDays = { $lte: delivery };

  // Freelancer-level filters (experience, tier). Dono ka intersection.
  let allowed = null;
  const restrictFreelancers = (ids) => {
    const next = new Set(ids.map(String));
    allowed = allowed ? new Set([...allowed].filter((id) => next.has(id))) : next;
  };

  if (experience !== undefined) {
    restrictFreelancers(
      await FreelancerProfile.distinct("user", { experienceYears: { $gte: experience } })
    );
  }

  if (tier) {
    const list = tier.split(",").map((t) => t.trim()).filter((t) => VALID_TIERS.includes(t));
    if (list.length) {
      restrictFreelancers(await FreelancerProfile.distinct("user", { sellerTier: { $in: list } }));
    }
  }

  if (allowed) filter.freelancer = { $in: [...allowed] };

  const [gigs, total] = await Promise.all([
    Gig.find(filter)
      .select("-description -faqs -deliverables")
      .populate("freelancer", "name avatar country")
      .populate("category", "name slug")
      .sort(buildSort(sort, Boolean(q)))
      .skip(skip)
      .limit(limit)
      .lean(),
    Gig.countDocuments(filter),
  ]);

  return { gigs: await attachSellerInfo(gigs), pagination: buildMeta(total, page, limit) };
};

export const getPopularTags = async (limit = 16) => {
  const rows = await Gig.aggregate([
    { $match: { status: GIG_STATUS.PUBLISHED } },
    { $unwind: "$tags" },
    { $group: { _id: { $toLower: "$tags" }, label: { $first: "$tags" }, count: { $sum: 1 } } },
    { $sort: { count: -1, label: 1 } },
    { $limit: limit },
  ]);
  return rows.map((r) => ({ tag: r.label, count: r.count }));
};

export const getGigSuggestions = async (rawQuery = "") => {
  const q = String(rawQuery || "").trim().slice(0, 80);
  if (!q) {
    return { didYouMean: null, categories: [], tags: [], gigs: [] };
  }

  const rx = new RegExp(escapeRegex(q), "i");

  const [matchingCategories, allCategories, matchingGigs, allTagRows, allGigTitles] = await Promise.all([
    Category.find({ isActive: true, name: rx }).select("name slug").limit(4).lean(),
    Category.find({ isActive: true }).select("name").lean(),
    Gig.find({
      status: GIG_STATUS.PUBLISHED,
      $or: [{ title: rx }, { tags: rx }],
    })
      .select("title slug startingPrice images ratingAverage")
      .sort({ ratingAverage: -1, views: -1 })
      .limit(5)
      .lean(),
    Gig.aggregate([
      { $match: { status: GIG_STATUS.PUBLISHED } },
      { $unwind: "$tags" },
      { $group: { _id: { $toLower: "$tags" }, label: { $first: "$tags" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 50 },
    ]),
    Gig.find({ status: GIG_STATUS.PUBLISHED }).select("title").limit(100).lean(),
  ]);

  const matchingTags = allTagRows
    .filter((r) => rx.test(r.label))
    .slice(0, 6)
    .map((r) => r.label);

  let didYouMean = null;
  if (matchingGigs.length === 0 && matchingCategories.length === 0 && matchingTags.length === 0) {
    const titleWords = allGigTitles.flatMap((g) => g.title.split(/[^a-zA-Z0-9+#.-]+/).filter((w) => w.length >= 3));
    const candidates = [
      ...allCategories.map((c) => c.name),
      ...allTagRows.map((t) => t.label),
      ...titleWords,
    ];
    didYouMean = findDidYouMean(q, [...new Set(candidates)]);
  }

  return {
    didYouMean,
    categories: matchingCategories,
    tags: matchingTags,
    gigs: matchingGigs.map((g) => ({
      _id: g._id,
      title: g.title,
      slug: g.slug,
      startingPrice: g.startingPrice,
      image: g.images?.[0]?.url ?? null,
      ratingAverage: g.ratingAverage,
    })),
  };
};