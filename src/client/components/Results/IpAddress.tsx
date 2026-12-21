import type { ReactNode } from 'react';
import { Card } from 'client/components/Form/Card';
import Row from 'client/components/Form/Row';

interface Props {
  data: string[];
  title: string;
  actionButtons: ReactNode;
}

const IpAddressCard = (props: Props): JSX.Element => (
  <Card heading={props.title} actionButtons={props.actionButtons}>
    {props.data.map((address) => (
      <Row key={address} lbl={address.includes(':') ? 'IPv6' : 'IPv4'} plaintext={address} />
    ))}
    <p>这里只显示本次解析返回的地址。不同网络、缓存或 CDN 节点可能给出不同结果。</p>
  </Card>
);

export default IpAddressCard;
