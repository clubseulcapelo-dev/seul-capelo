"use client";

import { useState } from "react";

// Campo de clave con botón para ver lo que se escribió.
export function CampoClave({
  nombre,
  autoComplete,
  minLength,
  etiqueta,
}: {
  nombre: string;
  autoComplete: string;
  minLength?: number;
  etiqueta: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-zinc-800">
      {etiqueta}
      <span className="flex items-center gap-2">
        <input
          name={nombre}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          className="w-full rounded-md border border-zinc-300 px-3 py-2 font-normal"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="rounded-md border border-zinc-300 px-3 py-2 text-xs font-normal text-zinc-700 hover:bg-zinc-100"
          aria-label={visible ? "Ocultar clave" : "Ver clave"}
        >
          {visible ? "Ocultar" : "Ver"}
        </button>
      </span>
    </label>
  );
}
