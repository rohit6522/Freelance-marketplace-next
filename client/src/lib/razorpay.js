let loaderPromise = null;

export function loadRazorpayScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser required"));
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) resolve(window.Razorpay);
      else reject(new Error("Razorpay SDK failed to initialize."));
    };
    script.onerror = () => {
      loaderPromise = null;
      reject(new Error("Could not load Razorpay Checkout SDK."));
    };
    document.body.appendChild(script);
  });

  return loaderPromise;
}
