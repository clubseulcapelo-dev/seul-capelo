"use server";

import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function registrar(formData: FormData) {
  const nombres = String(formData.get("nombres") ?? "").trim();
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();
  const clave = String(formData.get("clave") ?? "");

  if (!nombres || !correo || clave.length < 8) {
    redirect("/registro?error=Completa+todos+los+campos.+La+clave+debe+tener+al+menos+8+caracteres.");
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signUp({
    email: correo,
    password: clave,
    options: {
      data: { nombres },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/ingresar`,
    },
  });

  if (error) {
    redirect(`/registro?error=${encodeURIComponent("No se pudo crear la cuenta: " + error.message)}`);
  }
  redirect("/ingresar?revisa=1");
}

export async function ingresar(formData: FormData) {
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();
  const clave = String(formData.get("clave") ?? "");

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave });

  if (error) {
    redirect("/ingresar?error=Correo+o+clave+incorrectos.+Si+acabas+de+registrarte%2C+confirma+tu+correo.");
  }
  redirect("/panel");
}
