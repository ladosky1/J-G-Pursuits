import {
  IconBriefcase2,
  IconBell,
  IconChartBar,
} from "@tabler/icons-react";

const ProductPreview = () => {
  return (
    <div className="product-preview relative mx-auto h-full w-full max-w-130">
      <div aria-hidden="true" className="product-preview-glow" />
      <div aria-hidden="true" className="product-preview-grid" />

      <div
        aria-hidden="true"
        className="product-preview-back-card"
      />

      <div className="product-preview-main">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-red-400/40" />
            <span className="size-2.5 rounded-full bg-yellow-400/40" />
            <span className="size-2.5 rounded-full bg-green-400/40" />
          </div>
          <div className="h-6 w-18 rounded-full bg-[#A3E635]/20" />
        </div>

        {/* Heading skeleton */}
        <div className="mt-7 space-y-3">
          <div className="h-3.5 w-[45%] rounded-full bg-white/20" />
          <div className="h-2.5 w-[65%] rounded-full bg-white/10" />
        </div>

        {/* KPI skeletons */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="rounded-xl bg-white/4 p-3">
              <div
                className={`flex size-7 items-center justify-center rounded-lg ${
                  item === 0
                    ? "bg-[#A3E635]/20 text-[#A3E635]"
                    : item === 1
                      ? "bg-[#2DD4BF]/20 text-[#2DD4BF]"
                      : "bg-[#FB923C]/20 text-[#FB923C]"
                }`}
              >
                {item === 0 ? (
                  <IconBriefcase2 size={15} />
                ) : item === 1 ? (
                  <IconBell size={15} />
                ) : (
                  <IconChartBar size={15} />
                )}
              </div>

              <div className="mt-3 h-4 w-[60%] rounded-full bg-white/20" />
              <div className="mt-2 h-2 w-[80%] rounded-full bg-white/10" />
            </div>
          ))}
        </div>

        {/* Pipeline skeleton */}
        <div className="mt-4 rounded-xl bg-white/4 p-4">
          <div className="mb-4 h-2.5 w-[35%] rounded-full bg-white/15" />

          <div className="space-y-4">
            <div>
              <div className="mb-2 h-2 w-[28%] rounded-full bg-white/10" />
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[65%] rounded-full bg-[#2DD4BF]" />
              </div>
            </div>

            <div>
              <div className="mb-2 h-2 w-[35%] rounded-full bg-white/10" />
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[45%] rounded-full bg-[#FB923C]" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent item skeletons */}
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <div className="size-8 shrink-0 rounded-full bg-white/10" />

              <div className="min-w-0 flex-1 space-y-2">
                <div
                  className={`h-2.5 rounded-full bg-white/15 ${
                    item === 1 ? "w-[42%]" : "w-[55%]"
                  }`}
                />
                <div className="h-2 w-[35%] rounded-full bg-white/8" />
              </div>

              <div
                className={`h-5 w-14 shrink-0 rounded-full ${
                  item === 0
                    ? "bg-[#A3E635]/15"
                    : item === 1
                      ? "bg-[#2DD4BF]/15"
                      : "bg-[#FB923C]/15"
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Floating feature chips */}
      <div className="product-preview-chip product-preview-chip-one">
        <span className="size-2 rounded-full bg-[#2DD4BF]" />
        job applications
      </div>

      <div className="product-preview-chip product-preview-chip-two">
        <span className="size-2 rounded-full bg-[#FB923C]" />
        freelance gigs
      </div>

      <div className="product-preview-chip product-preview-chip-three">
        <span className="size-2 rounded-full bg-[#A3E635]" />
        follow-ups
      </div>

      <div className="product-preview-chip product-preview-chip-four">
        <span className="size-2 rounded-full bg-[#A3E635]" />
        progress
      </div>
    </div>
  );
};

export default ProductPreview;
