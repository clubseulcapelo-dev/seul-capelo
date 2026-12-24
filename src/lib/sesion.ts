import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/servidor";

// Devuelve el usuario conectado y su perfil. Si no hay sesión, manda a ingresar.
export async function sesionActual() {
  const supabase = await crearClienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/ingresar");

  const { data: perfil } = await supabase
    .from("perfiles")
    .select("id, club_id, rol, nombres")
    .eq("id", user.id)
    .single();
  if (!perfil) redirect("/ingresar");

  return { supabase, user, perfil };
}
