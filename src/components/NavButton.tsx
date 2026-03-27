import { useNavigate } from 'react-router-dom';

interface NavButtonProps {
  to: string;
  icon: string;
  label: string;
}

export const NavButton = ({ to, icon, label }: NavButtonProps) => {
  const navigate = useNavigate();

  return (
    <button onClick={() => navigate(to)} className="nav-button">
      <span className="icon">{icon}</span>
      <span>{label}</span>
    </button>
  );
};
