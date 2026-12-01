import type { ReactNode } from "react";
import {
  FONTS,
  SECTION_TITLES,
  type LayoutColumn,
  type LayoutField,
  type SheetData,
} from "./types";

/*
 * Spacing is padding, never margin, so a measured block is exactly as tall as
 * the room it takes.
 */

function Title({
  text,
  rx,
  color,
}: {
  text: string;
  rx: boolean;
  color?: string;
}) {
  return rx ? (
    <p
      className="pb-1 text-[1.8em] font-bold leading-tight text-teal-700"
      style={{ color }}
    >
      {text}
    </p>
  ) : (
    <p
      className="pb-0.5 text-[0.8em] font-bold uppercase tracking-wider text-zinc-500"
      style={{ color }}
    >
      {text}
    </p>
  );
}

/** The pieces of one column that a page break may fall between. */
export function columnBlocks(
  column: LayoutColumn,
  data: SheetData,
): ReactNode[] {
  return column.sections.flatMap((section) => {
    const { key } = section;
    const coloured = section.color ?? column.color;
    const lines: ReactNode[] =
      key === "medicines"
        ? data.medicines.map((m, i) => (
            <div key={i} className="pb-1.5">
              <p
                className={
                  coloured ? "font-semibold" : "font-semibold text-zinc-900"
                }
              >
                {i + 1}. {m.name}
              </p>
              {m.detail && (
                <p
                  className={
                    coloured
                      ? "text-[0.85em] opacity-70"
                      : "text-[0.85em] text-zinc-500"
                  }
                >
                  {m.detail}
                </p>
              )}
              {m.usage && <p>{m.usage}</p>}
            </div>
          ))
        : data.lines[key].map((line, i) => <p key={i}>{line}</p>);
    // The title goes with the first line, so it is never left at a page end.
    return lines.map((line, i) => (
      <div
        key={`${key}-${i}`}
        // Lets the design screen find the section on the page.
        data-section={key}
        className="break-words"
        style={{
          paddingBottom: i === lines.length - 1 ? "3mm" : 0,
          fontSize: section.fontSize && `${section.fontSize}pt`,
          fontFamily: section.font && FONTS[section.font].css,
          color: section.color,
        }}
      >
        {i === 0 && !section.hideTitle && (
          <Title
            text={section.title || SECTION_TITLES[key]}
            rx={key === "medicines"}
            color={section.headingColor ?? column.headingColor}
          />
        )}
        {line}
      </div>
    ));
  });
}

function value(field: LayoutField, data: SheetData): string {
  const { doctor, patient } = data;
  switch (field.key) {
    case "doctor.name":
      return doctor.name;
    case "doctor.nameBN":
      return doctor.nameBN ?? "";
    case "doctor.degrees":
      return doctor.degrees;
    case "doctor.specialities":
      return doctor.specialities;
    case "doctor.bmdc":
      return doctor.bmdc ?? "";
    case "visit.date":
      return data.date;
    case "patient.name":
      return patient.name;
    case "patient.age":
      return patient.age === undefined ? "" : String(patient.age);
    case "patient.gender":
      return patient.gender ?? "";
    case "patient.weight":
      return patient.weight === undefined ? "" : `${patient.weight} kg`;
    case "patient.height":
      return patient.height === undefined ? "" : `${patient.height} cm`;
    case "patient.mobile":
      return patient.mobile ?? "";
    default:
      return "";
  }
}

export function FieldContent({
  field,
  data,
}: {
  field: LayoutField;
  data: SheetData;
}) {
  if (field.key === "text") return <>{field.text}</>;
  if (field.key === "line") {
    return (
      <div style={{ borderTop: `0.4mm solid ${field.color ?? "#3f3f46"}` }} />
    );
  }
  if (field.key === "signature") {
    return (
      <>
        {!data.draft && data.doctor.signatureUrl && (
          // A short-lived private link, outside the Next image optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.doctor.signatureUrl}
            alt="Signature"
            className="mx-auto object-contain"
            style={{ height: "14mm" }}
          />
        )}
        <p className="border-t border-zinc-400 pt-1">{data.doctor.name}</p>
      </>
    );
  }
  const text = value(field, data);
  if (!text) return null;
  return <>{field.text ? `${field.text} ${text}` : text}</>;
}
