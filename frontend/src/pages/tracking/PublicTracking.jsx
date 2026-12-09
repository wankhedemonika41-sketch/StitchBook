
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

function PublicTracking() {
  const { token } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrackingDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API}/track/${token}`
        );

        setOrder(response.data.order);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to find tracking details for this order."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrackingDetails();
  }, [token]);

  const stages = [
    "Received",
    "Cutting",
    "Stitching",
    "Ready",
    "Delivered"
  ];

  const currentStageIndex = stages.indexOf(order?.stage);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EF]">
        <p className="text-sm text-[#642D3A]">
          Loading tracking details...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4EF] px-5">
        <div className="w-full max-w-md border border-[#E7D3CE] bg-white p-8 text-center">
          <h1 className="font-serif text-3xl text-[#642D3A]">
            Tracking unavailable
          </h1>

          <p className="mt-4 text-sm leading-6 text-[#887B7B]">
            {error || "No tracking information was found."}
          </p>

          <Link
            to="/"
            className="mt-7 inline-block bg-[#642D3A] px-6 py-3 text-sm text-white hover:bg-[#4E202D]"
          >
            Back to StitchBook
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F4EF] px-5 py-12 text-[#292426] sm:px-8">
      <div className="mx-auto max-w-2xl">

        <div className="mb-10 text-center">
          <h1 className="font-serif text-4xl font-semibold text-[#642D3A]">
            stitchbook<span className="text-[#A66B75]">.</span>
          </h1>

          <p className="mt-3 text-xs tracking-[0.2em] text-[#96646D]">
            ORDER TRACKING
          </p>
        </div>

        <div className="border border-[#E7D3CE] bg-white p-6 shadow-sm sm:p-10">

          <div className="border-b border-[#E7D3CE] pb-6">
            <p className="text-xs tracking-widest text-[#927D7E]">
              ORDER CODE
            </p>

            <h2 className="mt-2 break-all font-serif text-2xl text-[#642D3A]">
              {order.orderCode}
            </h2>

            <p className="mt-3 text-sm text-[#887B7B]">
              Garment: {order.garmentType}
            </p>
          </div>

          <div className="py-7">
            <p className="mb-6 text-sm font-semibold text-[#642D3A]">
              Order progress
            </p>

            <div className="space-y-5">
              {stages.map((stage, index) => {
                const completed =
                  currentStageIndex >= index;

                const current =
                  currentStageIndex === index;

                return (
                  <div
                    key={stage}
                    className="flex items-center gap-4"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${
                        completed
                          ? "border-[#642D3A] bg-[#642D3A] text-white"
                          : "border-[#D9B8B5] text-[#A58E8D]"
                      }`}
                    >
                      {completed ? "✓" : index + 1}
                    </div>

                    <div className="flex-1">
                      <p
                        className={`text-sm ${
                          current
                            ? "font-semibold text-[#642D3A]"
                            : completed
                              ? "text-[#6D6263]"
                              : "text-[#A58E8D]"
                        }`}
                      >
                        {stage}
                      </p>

                      {current && (
                        <p className="mt-1 text-xs text-[#96646D]">
                          Current order stage
                        </p>
                      )}
                    </div>

                    {current && (
                      <span className="text-xs font-medium text-[#642D3A]">
                        Current
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 border-t border-[#E7D3CE] pt-6">
            <div>
              <p className="text-xs text-[#927D7E]">
                Order date
              </p>

              <p className="mt-2 text-sm font-medium text-[#642D3A]">
                {formatDate(order.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#927D7E]">
                Expected delivery
              </p>

              <p className="mt-2 text-sm font-medium text-[#642D3A]">
                {formatDate(order.deliveryDate)}
              </p>
            </div>
          </div>

        </div>

        <p className="mt-7 text-center text-xs text-[#927D7E]">
          Thank you for choosing StitchBook.
        </p>

      </div>
    </div>
  );
}

export default PublicTracking;
