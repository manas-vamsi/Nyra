import MagneticButton from "@/components/ui/MagneticButton";

export default function NotFound() {
  return (
    <section className="wrap flex min-h-dvh flex-col items-center justify-center text-center">
      <p className="eyebrow mb-5">Error 404</p>
      <h1 className="t-hero display font-semibold tracking-[-0.04em] text-gradient">
        404
      </h1>
      <p className="t-lead mt-4 max-w-md text-ink-dim">
        This page drifted off into the neural void. Riya looked everywhere and
        came up empty.
      </p>
      <div className="mt-8">
        <MagneticButton href="/" variant="primary">
          Back to home
        </MagneticButton>
      </div>
    </section>
  );
}
