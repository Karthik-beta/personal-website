import Link from "next/link";
import { Container } from "@/components/ui/container";
import { home } from "@/content/home";

/** The way into /decisions (ADR 0039): one question, on the page's own ink. */
export function Invitation() {
  const { invitation } = home;
  return (
    <Link
      href="/decisions"
      data-track="decisions_open"
      data-track-placement="home"
      className="group block bg-ink py-10 text-paper -outline-offset-8 focus-visible:outline-paper lg:py-18"
    >
      <Container className="grid gap-2.5">
        <h2 className="text-2xl headline lg:text-3xl">{invitation.title}</h2>
        <p className="underline decoration-1 underline-offset-[0.2em] group-hover:decoration-2">
          {invitation.link}
        </p>
      </Container>
    </Link>
  );
}
