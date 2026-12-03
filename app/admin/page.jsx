import AdminDashboard from '../../components/AdminDashboard';
export const metadata={title:'Staff Administration',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default function AdminPage(){return <div className="wrap interior"><AdminDashboard/></div>}
