import { Link, NavLink, useNavigate } from 'react-router-dom';

const ownerLinks = [
  { label: 'Dashboard', path: '/owner/dashboard' },
  { label: 'Customers', path: '/owner/customers' },
  { label: 'Measurements', path: '/owner/measurements' },
  { label: 'Orders', path: '/owner/orders' },
  { label: 'Delivery Calendar', path: '/owner/calendar' },
  { label: 'Staff', path: '/owner/staff' }
];

const staffLinks = [
  { label: 'Dashboard', path: '/staff/dashboard' },
  { label: 'My Orders', path: '/staff/orders' }
];

function Sidebar({ role = 'owner' }) {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem('stitchbookUser') || '{}'
  );

  const links = role === 'staff' ? staffLinks : ownerLinks;

  const logout = () => {
    sessionStorage.removeItem('stitchbookToken');
    sessionStorage.removeItem('stitchbookUser');
    navigate('/login');
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#eadfda] bg-[#fffdfb] p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-6">

      <Link
        to="/"
        className="mb-7 font-serif text-3xl font-bold tracking-tight text-[#642D3A] md:mb-12"
      >
        stitchbook.
      </Link>

      <p className="mb-4 text-[10px] font-bold tracking-[1.6px] text-[#A18B8B]">
        WORKSPACE
      </p>

      <nav className="flex gap-2 overflow-x-auto md:flex-col">
        {links.map(link => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-4 py-3 text-sm transition ${
                isActive
                  ? 'bg-[#f2e7e5] font-semibold text-[#642D3A]'
                  : 'text-[#6e6263] hover:bg-[#f8f0ee] hover:text-[#642D3A]'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5 border-t border-[#eee5e1] pt-5 md:mt-auto">

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f2e7e5] text-sm font-semibold text-[#642D3A]">
            {(user.name || (role === 'staff' ? 'S' : 'O'))
              .charAt(0)
              .toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#292426]">
              {user.name || (role === 'staff' ? 'Staff' : 'Owner')}
            </p>

            <p className="text-xs text-[#98888a]">
              {role === 'staff' ? 'Staff Member' : 'Store Owner'}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full rounded-lg border border-[#eadfda] px-4 py-3 text-sm font-medium text-[#642D3A] transition hover:bg-[#f8f0ee]"
        >
          Log out
        </button>

      </div>
    </aside>
  );
}

export default Sidebar;
