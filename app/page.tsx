import { Figtree } from "next/font/google";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export default function Home() {
  return (
    <div className={`${figtree.className} min-h-screen`}>
      <h1 className="absolute left-[51px] top-[56px] text-5xl font-medium leading-tight text-foreground">
        Let your users search &amp; take actions inside your app
      </h1>
    </div>
  );
}
