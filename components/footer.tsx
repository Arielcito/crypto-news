'use client';

import { useDomain } from '@/lib/use-domain';
import { useTheme } from '@/lib/theme-provider';
import { Section, Container } from '@/components/craft';
import Balancer from "react-wrap-balancer";
import Image from "next/image";
import Link from "next/link";
import { MessageSquare, Twitter, Instagram, Youtube } from 'lucide-react';
import { FaXTwitter } from 'react-icons/fa6'
import { FaTelegram, FaTiktok, FaYoutube } from 'react-icons/fa'

export function Footer() {
  const { site, isBitcoinArg } = useDomain();
  const { theme } = useTheme();

  return (
    <footer>
      <Section>
        <Container className="grid md:grid-cols-[1.4fr_0.7fr_0.8fr_0.5fr_1fr] gap-10 h-full">
          <div className="flex flex-col gap-6 not-prose">
            <Link href="/" className="flex items-center gap-4">
              <Image
                src={theme === 'dark' ? site.logoDark : site.logo}
                alt={site.name}
                width={42}
                height={26.44}
              />
              <h3 className="text-xl font-medium">{site.name}</h3>
            </Link>

              <p>
                <Balancer>+{new Date().getFullYear() - 2017} años informando sobre criptomonedas en Argentina y Latinoamérica.</Balancer>
              </p>

          </div>
          <nav aria-label="Institucional" className="flex flex-col gap-3 text-sm">
            <h2 className="font-medium text-base">Institucional</h2>
            <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
              Sobre nosotros
            </Link>
            <Link href="/politica-editorial" className="text-muted-foreground hover:text-primary transition-colors">
              Política editorial
            </Link>
            <Link href="/contacto" className="text-muted-foreground hover:text-primary transition-colors">
              Contacto
            </Link>
          </nav>
          <nav aria-label="Cotizaciones" className="flex flex-col gap-3 text-sm">
            <h2 className="font-medium text-base">Cotizaciones en vivo</h2>
            <Link href="/dolar-cripto" className="text-muted-foreground hover:text-primary transition-colors">
              Dólar cripto hoy
            </Link>
            <Link href="/precio-bitcoin" className="text-muted-foreground hover:text-primary transition-colors">
              Precio de bitcoin en pesos
            </Link>
            <h2 className="font-medium text-base mt-2">Guías</h2>
            <Link href="/guias/que-es-bitcoin-como-funciona" className="text-muted-foreground hover:text-primary transition-colors">
              Qué es Bitcoin
            </Link>
            <Link href="/guias/halving-bitcoin-que-es-proximo" className="text-muted-foreground hover:text-primary transition-colors">
              Halving de Bitcoin
            </Link>
            <Link href="/guias/mineria-de-bitcoin-como-funciona" className="text-muted-foreground hover:text-primary transition-colors">
              Minería de Bitcoin
            </Link>
            <Link href="/guias/que-es-ethereum-como-funciona" className="text-muted-foreground hover:text-primary transition-colors">
              Qué es Ethereum
            </Link>
            <Link href="/guias/como-comprar-bitcoin-en-argentina" className="text-muted-foreground hover:text-primary transition-colors">
              Cómo comprar bitcoin
            </Link>
            <Link href="/guias/como-comprar-usdt-en-argentina" className="text-muted-foreground hover:text-primary transition-colors">
              Cómo comprar USDT
            </Link>
            <Link href="/guias/que-son-las-stablecoins-usdt-usdc" className="text-muted-foreground hover:text-primary transition-colors">
              Qué son las stablecoins
            </Link>
            <Link href="/guias/como-enviar-usdt-redes-trc20-bep20-erc20" className="text-muted-foreground hover:text-primary transition-colors">
              Cómo enviar USDT: redes
            </Link>
            <Link href="/guias/lightning-network-que-es-como-usarla" className="text-muted-foreground hover:text-primary transition-colors">
              Qué es Lightning Network
            </Link>
            <Link href="/guias/que-es-blockchain-como-funciona" className="text-muted-foreground hover:text-primary transition-colors">
              Qué es blockchain
            </Link>
            <Link href="/guias/cripto-e-inflacion-argentina" className="text-muted-foreground hover:text-primary transition-colors">
              Cripto e inflación
            </Link>
            <Link href="/guias/cobrar-en-cripto-desde-el-exterior-freelancer" className="text-muted-foreground hover:text-primary transition-colors">
              Cobrar en cripto del exterior
            </Link>
            <Link href="/guias/estafas-cripto-como-detectarlas" className="text-muted-foreground hover:text-primary transition-colors">
              Estafas cripto
            </Link>
            <Link href="/guias/como-vender-bitcoin-y-pasar-a-pesos" className="text-muted-foreground hover:text-primary transition-colors">
              Cómo pasar cripto a pesos
            </Link>
            <Link href="/guias/billetera-bitcoin-como-guardar-cripto" className="text-muted-foreground hover:text-primary transition-colors">
              Cómo guardar tus cripto
            </Link>
            <Link href="/guias/exchanges-registrados-cnv" className="text-muted-foreground hover:text-primary transition-colors">
              Exchanges registrados en la CNV
            </Link>
            <Link href="/guias/como-declarar-cripto-arca" className="text-muted-foreground hover:text-primary transition-colors">
              Cómo declarar cripto ante ARCA
            </Link>
          </nav>
          <div className="flex flex-col gap-4 text-sm">
            <h2 className="font-medium text-base">Social</h2>
            <div className="flex gap-4">
              {site.socialLinks.instagram && (
                <Link
                  className="text-foreground hover:text-primary transition-colors"
                  href={site.socialLinks.instagram}
                  aria-label={`Instagram de ${site.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram size={20} />
                </Link>
              )}
              {site.socialLinks.telegram && (
                <Link
                  className="text-foreground hover:text-primary transition-colors"
                  href={site.socialLinks.telegram}
                  aria-label={`Telegram de ${site.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaTelegram size={20} />
                </Link>
              )}
              {site.socialLinks.tiktok && (
                <Link
                  className="text-foreground hover:text-primary transition-colors"
                  href={site.socialLinks.tiktok}
                  aria-label={`TikTok de ${site.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaTiktok size={20} />
                </Link>
              )}
              {site.socialLinks.youtube && (
                <Link
                  className="text-foreground hover:text-primary transition-colors"
                  href={site.socialLinks.youtube}
                  aria-label={`YouTube de ${site.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaYoutube size={20} />
                </Link>
              )}
              {site.socialLinks.twitter && (
                <Link
                  className="text-foreground hover:text-primary transition-colors"
                  href={site.socialLinks.twitter}
                  aria-label={`X de ${site.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaXTwitter size={20} />
                </Link>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="font-medium text-base">Publicidad</h2>
            <p className="text-sm">¿Querés aparecer en nuestra web?</p>
            <p className="text-sm text-muted-foreground">Llegá a miles de lectores interesados en criptomonedas y blockchain.</p>
            <a 
              href={`mailto:${site.socialLinks.email}`}
              className="text-sm text-primary hover:underline font-medium"
            >
              Contactanos → {site.socialLinks.email}
            </a>
          </div>
        </Container>
        <Container className="mt-8 pt-8 border-t">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {site.name}. Todos los derechos reservados.
            <br />
            Una empresa de <a href="https://bitcoinargentinagroup.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">Bitcoin Argentina Group</a>.
          </p>
        </Container>
      </Section>
    </footer>
  );
} 