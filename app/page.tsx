import { Figtree } from "next/font/google";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400"],
});

export default function Home() {
  return (
    <div className={`${figtree.className} min-h-screen`}>
      <p className="absolute left-[51px] top-[56px] font-normal text-foreground">
        Let your users search &amp; take actions inside your app
      </p>
    </div>
  );
}
