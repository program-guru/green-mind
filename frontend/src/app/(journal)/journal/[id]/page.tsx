
export default function page({ params }: { params: { id: number } }) {
  const { id } = params;
  return (
    <div>Journal ID: {id}</div>
  )
}
