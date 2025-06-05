import Button from './Button';

export default {
  title: 'Atoms/Button',
  component: Button,
};

export const Primary = {
  args: { children: 'Primary Button' },
};

export const Secondary = {
  args: { variant: 'secondary', children: 'Secondary Button' },
};
