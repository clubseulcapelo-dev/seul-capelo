import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Cliente de Supabase para el servidor (páginas y acciones).
// Usa la clave pública; la seguridad la dan las reglas de la base de datos.
export async function crearClienteServidor() {
  const almacen = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return almacen.getAll();
        },
        setAll(lista) {
          try {
            lista.forEach(({ name, value, options }) =>
              almacen.set(name, value, options)
            );
          } catch {
            // Llamado desde un componente de solo lectura: Supabase refresca la sesión en proxy.ts.
          }
        },
      },
    }
  );
}
