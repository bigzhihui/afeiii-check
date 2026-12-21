import { Card } from 'client/components/Form/Card';
import Row, { Section } from 'client/components/Form/Row';

const DnsServerCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const { domain, zone, dns } = props.data;
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row lbl="查询域名" plaintext={domain} />
      {zone ? (
        <Row lbl="所属 DNS 区域" plaintext={zone} term="ns-record" />
      ) : (
        <p>本次未查到所属区域的 NS 记录。</p>
      )}
      {dns.map((server: any, index: number) => (
        <Section key={server.hostname} title={`名称服务器 ${index + 1}`}>
          <Row lbl="主机名" plaintext={server.hostname} />
          {server.addresses.map((address: string) => (
            <Row key={address} lbl={address.includes(':') ? 'IPv6' : 'IPv4'} plaintext={address} />
          ))}
          {server.incomplete ? (
            <p>地址查询未完成，已保留查到的结果。</p>
          ) : (
            !server.addresses.length && <p>未查到此名称服务器的地址。</p>
          )}
        </Section>
      ))}
    </Card>
  );
};

export default DnsServerCard;
