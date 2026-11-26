// The production icon, as GitHub shows the PureCode app, whatever this build's channel.
import appIconUrl from "../../../../assets/prod/purecode-black-web-apple-touch-180.png";

export function PureCodeAppIcon(props: { readonly className?: string }) {
  return <img src={appIconUrl} alt="" className={props.className} />;
}
