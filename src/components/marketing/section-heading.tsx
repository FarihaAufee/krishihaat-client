type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
  inverse?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  inverse = false,
}: SectionHeadingProps) {
  return (
    <div className="max-w-2xl">
      <p
        className={`mb-4 text-xs font-semibold tracking-[0.2em] uppercase ${
          inverse ? "text-[#c5d0bd]" : "text-[#64745f]"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`text-4xl leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-6xl ${
          inverse ? "text-[#f3f0e6]" : "text-[#14251d]"
        }`}
      >
        {title}
      </h2>
      <p
        className={`mt-5 max-w-xl text-base leading-7 sm:text-lg ${
          inverse ? "text-[#d6dfd0]" : "text-[#586657]"
        }`}
      >
        {description}
      </p>
    </div>
  );
}
