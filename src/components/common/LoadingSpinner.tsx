export default function LoadingSpinner() {
  return (
    <div
      className='grid min-h-[40vh] place-items-center'
      role='status'
      aria-label='Loading'
    >
      <div className='h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600' />
    </div>
  );
}
