import * as crypto from 'crypto';

export const verifySignature = ({
  payload,
  payloadEncoding,
  certificate,
  signature,
  signatureEncoding,
  signatureVersion,
}: {
  payload: string;
  payloadEncoding?: crypto.BinaryToTextEncoding;
  certificate: string;
  signature: string;
  signatureEncoding?: crypto.BinaryToTextEncoding;
  signatureVersion: string;
}) => {
  const verifier =
    signatureVersion === '1'
      ? crypto.createVerify('RSA-SHA1')
      : crypto.createVerify('RSA-SHA256');

  verifier.update(payload, payloadEncoding ?? 'utf-8');

  return verifier.verify(certificate, signature, signatureEncoding ?? 'base64');
};
