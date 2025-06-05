import Lottie from 'lottie-react';
import confettiAnimation from './lottie/confetti.json';

export default function Confetti() {
  return <Lottie animationData={confettiAnimation} loop={false} />;
}
