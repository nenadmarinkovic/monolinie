import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="flex min-h-[calc(100dvh-var(--head))] flex-col px-edge pt-[clamp(56px,8.3vw,120px)] pb-16">
          <h1 className="max-w-[calc(100%-180px)] font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-md:max-w-none max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
            Software shaped around the way you work.{" "}
            <span className="mt-[.28em] block text-muted">
              From a simple website for your business to a custom app, built around you.
            </span>
          </h1>
        </section>
      </main>
      <Footer />
    </>
  );
}
