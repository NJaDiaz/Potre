export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
// La landing de la CCTA es la página principal
export default function RootPage() { redirect('/landing') }
