export interface Network {
  id?: string;
  default?: boolean;
  name?: string;
  address?: string;
  username?: string;
  password?: string;
}

export interface NetworkItemProps {
  network: Network;
  active?: boolean;
  expanded?: boolean;
  onActive?: any;
  onExpand?: () => void;
}
