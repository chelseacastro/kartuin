export default function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? 'M14 4 7 11l7 7' : 'M8 4l7 7-7 7'} />
    </svg>
  );
}
