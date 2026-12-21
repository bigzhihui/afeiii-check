import { Card, Note } from 'client/components/Form/Card';
import Row, { Section } from 'client/components/Form/Row';
import { checkContact, checkExpires } from 'client/analysis/rules/security-txt';

const labels: Record<string, string> = {
  contact: '联系方式',
  expires: '到期时间',
  encryption: '加密密钥地址',
  policy: '披露政策',
  acknowledgments: '致谢',
  canonical: '规范地址',
  'preferred-languages': '首选语言',
  hiring: '招聘',
  csaf: '安全公告',
};
const SecurityTxtCard = (props: { data: any; title: string; actionButtons: any }): JSX.Element => {
  const { isPresent, foundIn, pageUrl, isPgpSigned, fields = {}, content } = props.data;
  const expires = checkExpires(fields);
  return (
    <Card heading={props.title} actionButtons={props.actionButtons}>
      <Row
        lbl="读取结果"
        val={isPresent ? '找到文件' : '两个路径均未找到文件'}
        term="security-txt"
      />
      {isPresent && (
        <>
          <Row lbl="最终地址" plaintext={pageUrl} />
          {foundIn === '/security.txt' && (
            <Note>本次从旧路径读取，请核对 /.well-known/security.txt。</Note>
          )}
          {checkContact(fields) && <Row lbl="联系方式" val="未设置" term="security-txt-contact" />}
          {Object.entries(fields).map(([field, value]) => {
            const key = field.replace(/\d+$/, '').toLowerCase();
            const label = Object.hasOwn(labels, key) ? labels[key] : field;
            return (
              <Row
                key={field}
                lbl={label}
                plaintext={String(value)}
                term={
                  key === 'contact'
                    ? 'security-txt-contact'
                    : key === 'expires'
                      ? 'security-txt-expires'
                      : undefined
                }
              />
            );
          })}
          {expires && <p>{expires.title}</p>}
          <Row
            lbl="PGP 签名标记"
            val={isPgpSigned ? '已发现，未验签' : '未发现'}
            term="security-txt-signature"
          />
          <Section title="查看完整原文" collapsible>
            <Row plaintext={content} />
          </Section>
        </>
      )}
    </Card>
  );
};
export default SecurityTxtCard;
