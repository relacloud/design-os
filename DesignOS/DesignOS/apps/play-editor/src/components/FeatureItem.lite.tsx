interface Props { title: string; description: string; }
export default function FeatureItem(props: Props) { return <div><h4>{props.title}</h4><p>{props.description}</p></div>; }
