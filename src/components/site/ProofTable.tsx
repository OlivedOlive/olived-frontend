import Image, { type StaticImageData } from "next/image";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import iocLogo from "@/assets/images/certs/ioc-logo.png";
import onhLogo from "@/assets/images/certs/onh-logo.png";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import { getPageContext } from "@/lib/page-context";

type Body = { name: string; text: string; logo?: StaticImageData };

/**
 * Who vouches for OLIVED, by what each body does: a recognition, an official control, a
 * registration, a certification and an independent test are different things and are never shown as
 * one list of "certifications". Names are proper names, the same in every language.
 */
export async function ProofTable() {
  const { copy } = await getPageContext();
  const { kinds, note } = copy.business.quality;
  const { items, labs } = copy.qualityCertifications;
  const rows: { kind: string; bodies: Body[] }[] = [
    { kind: kinds.recognition, bodies: [{ name: "International Olive Council (IOC)", text: items.ioc, logo: iocLogo }] },
    { kind: kinds.control, bodies: [{ name: "Office National de l'Huile (ONH)", text: items.onh, logo: onhLogo }] },
    {
      kind: kinds.certification,
      bodies: [
        { name: "EU Organic", text: items.euOrganic, logo: certEuOrganic },
        { name: "USDA Organic (NOP)", text: items.usdaOrganic, logo: certUsdaOrganic },
      ],
    },
    {
      kind: kinds.testing,
      bodies: [
        { name: "SGS", text: labs.sgs, logo: sgsLogo },
        { name: "Oléa Conseil", text: labs.olea },
        { name: "TTS Monastir", text: labs.tts, logo: ttsLogo },
      ],
    },
    { kind: kinds.registration, bodies: [{ name: "U.S. FDA", text: items.fda }] },
  ];

  return (
    <div className="proof">
      <dl>
        {rows.map((row) => (
          <div key={row.kind} className="proof-row">
            <dt>{row.kind}</dt>
            {row.bodies.map((body) => (
              <dd key={body.name}>
                <span className="proof-logo">{body.logo && <Image src={body.logo} alt="" sizes="80px" />}</span>
                <span>
                  <strong>{body.name}</strong>
                  <span>{body.text}</span>
                </span>
              </dd>
            ))}
          </div>
        ))}
      </dl>
      <p className="s-note">{note}</p>
    </div>
  );
}
