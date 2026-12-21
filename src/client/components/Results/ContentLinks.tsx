import { Card } from 'client/components/Form/Card';
import Row, { Section } from 'client/components/Form/Row';

const ContentLinksCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const internal: string[] = props.data.internal || [];
  const external: string[] = props.data.external || [];
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Section title="链接概况">
        <Row lbl="最终页面" plaintext={props.data.pageUrl} />
        <Row lbl="网页链接出现次数" val={props.data.occurrences} />
        <Row lbl="站内链接数" val={internal.length} />
        <Row lbl="外部链接数" val={external.length} />
      </Section>
      <p>按最终页面的主机名归类，去掉片段后去重。脚本渲染出的链接可能不在统计内。</p>
      {internal.length > 0 && (
        <Section title="站内链接" collapsible>
          {internal.map((link) => (
            <Row key={link}>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                style={{ overflowWrap: 'anywhere', minWidth: 0 }}
              >
                {link}
              </a>
            </Row>
          ))}
        </Section>
      )}
      {external.length > 0 && (
        <Section title="外部链接" collapsible>
          {external.map((link) => (
            <Row key={link}>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                style={{ overflowWrap: 'anywhere', minWidth: 0 }}
              >
                {link}
              </a>
            </Row>
          ))}
        </Section>
      )}
    </Card>
  );
};

export default ContentLinksCard;
