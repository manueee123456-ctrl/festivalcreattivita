import { School, TrainFront, TreePine, Umbrella, Waves } from "lucide-react";

/**
 * Percorso scuola → parco → mare: la spina dorsale del festival diffuso.
 * Verticale su mobile (pin grandi, linea corallo, etichette ≥15px),
 * orizzontale da md in su. Tempi a piedi approssimativi dalla fermata
 * Metromare di Miramare, coerenti in tutto il sito:
 * ~7 min scuola/parco, ~15 min Parco del Mare, ~17 min Rimini Terme.
 * La linea si disegna allo scroll (PosterAnimations, data-path*).
 */
const TAPPE = [
  {
    nome: "Metromare Miramare",
    tempo: "Partenza",
    nota: "Fermata del Metromare Rimini–Riccione: scendi qui e il festival è a piedi.",
    Icon: TrainFront,
    pin: "bg-mare text-white",
  },
  {
    nome: "Scuola Agostino Di Duccio",
    tempo: "~7 min a piedi",
    nota: "Viale Parigi. Base operativa e accoglienza: qui si ribalta la scuola.",
    Icon: School,
    pin: "bg-corallo text-[#123240]",
  },
  {
    nome: "Parco Spina Verde",
    tempo: "~7 min a piedi",
    nota: "Il cuore dei laboratori pratici all'aperto, tra gli alberi del quartiere.",
    Icon: TreePine,
    pin: "bg-foglia-700 text-white",
  },
  {
    nome: "Parco del Mare",
    tempo: "~15 min a piedi",
    nota: "Lungomare Guido Spadazzi. Eventi conclusivi e appuntamenti serali, fronte mare.",
    Icon: Waves,
    pin: "bg-turchese-700 text-white",
  },
  {
    nome: "Rimini Terme",
    tempo: "~17 min a piedi",
    nota: "In fondo al lungomare di Miramare: il percorso finisce dove comincia la spiaggia.",
    Icon: Umbrella,
    pin: "bg-sole text-[#123240]",
  },
];

export default function PercorsoLuoghi() {
  return (
    <div data-path className="relative">
      {/* Linea del percorso: verticale su mobile, orizzontale su desktop */}
      <div
        data-path-line
        aria-hidden="true"
        className="absolute bottom-4 left-[27px] top-4 w-1 bg-corallo md:bottom-auto md:left-6 md:right-6 md:top-[27px] md:h-1 md:w-auto"
      />
      <ol className="relative grid grid-cols-1 gap-8 md:grid-cols-5 md:gap-4">
        {TAPPE.map((t) => (
          <li key={t.nome} className="relative pl-20 md:pl-0 md:pt-20">
            <span
              data-path-pin
              className={`absolute left-0 top-0 z-10 flex h-14 w-14 items-center justify-center rounded-[4px] shadow-[4px_4px_0_rgba(18,50,64,0.25)] ${t.pin}`}
              aria-hidden="true"
            >
              <t.Icon className="h-7 w-7" />
            </span>
            <p className="text-[15px] font-extrabold uppercase tracking-wide text-danger">{t.tempo}</p>
            <h3 className="mt-0.5 text-lg font-extrabold leading-snug">{t.nome}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-inchiostro/75">{t.nota}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
