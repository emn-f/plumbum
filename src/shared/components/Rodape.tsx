import React from 'react';
import { Box, Container, Divider, Grid, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useEditorialPalette } from '../themes';
import mosaicoLogo from './imgs/rodape/mosaico.png';
import prpgiIfbaLogo from './imgs/rodape/prpgi_ifba.png';
import cnpqLogo from './imgs/rodape/cnpq.png';

interface IRodape {
  children?: React.ReactNode;
}

const INSTITUTIONAL_LOGOS = [
  {
    src: mosaicoLogo,
    alt: 'Grupo de Pesquisa Mosaico',
    href: 'http://dgp.cnpq.br/dgp/espelhogrupo/300704',
  },
  {
    src: prpgiIfbaLogo,
    alt: 'PRPGI – IFBA',
    href: 'https://portal.ifba.edu.br/prpgi',
  },
  {
    src: cnpqLogo,
    alt: 'CNPq',
    href: 'https://www.gov.br/cnpq/pt-br',
  },
];

export const Rodape: React.FC<IRodape> = () => {
  const ed = useEditorialPalette();

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: ed.espresso,
        color: '#D5BDA7',
        pt: 5,
        pb: 3,
        mt: 'auto',
        borderTop: '3px solid #FBC02D',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} md={5}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: '"Newsreader", Georgia, serif',
                color: '#FBF9F5',
                fontWeight: 700,
                mb: 1,
              }}
            >
              Plumbum
            </Typography>
            <Typography variant="body2" sx={{ color: '#D5BDA7', lineHeight: 1.75, mb: 2.5 }}>
              Plataforma educacional gratuita para planejamento e produção textual,
              fundamentada na metodologia do plano de texto de Cabral (2013) e
              desenvolvida pelo Grupo de Pesquisa Mosaico no IFBA – Campus Camaçari.
            </Typography>

            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
              {INSTITUTIONAL_LOGOS.map((item) => (
                <Box
                  key={item.alt}
                  component="a"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.alt}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: '#FBF9F5',
                    borderRadius: 1.5,
                    px: 1.25,
                    py: 0.75,
                    border: '1px solid #D5BDA7',
                    transition: 'transform 0.15s ease, border-color 0.15s ease',
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      borderColor: '#FBC02D',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src={item.src}
                    alt={item.alt}
                    sx={{ height: 30, width: 'auto', maxWidth: 110, objectFit: 'contain' }}
                  />
                </Box>
              ))}
            </Stack>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle2" sx={{ color: '#FBF9F5', fontWeight: 700, mb: 1.5 }}>
              Navegação
            </Typography>
            <Stack spacing={1}>
              <Link
                component={RouterLink}
                to="/home"
                color="#D5BDA7"
                underline="hover"
                variant="body2"
                sx={{ '&:hover': { color: '#FBC02D' } }}
              >
                Início
              </Link>
              <Link
                component={RouterLink}
                to="/metodologia"
                color="#D5BDA7"
                underline="hover"
                variant="body2"
                sx={{ '&:hover': { color: '#FBC02D' } }}
              >
                Metodologia
              </Link>
              <Link
                component={RouterLink}
                to="/sobre"
                color="#D5BDA7"
                underline="hover"
                variant="body2"
                sx={{ '&:hover': { color: '#FBC02D' } }}
              >
                Sobre o Projeto
              </Link>
              <Link
                component={RouterLink}
                to="/contato"
                color="#D5BDA7"
                underline="hover"
                variant="body2"
                sx={{ '&:hover': { color: '#FBC02D' } }}
              >
                Contato
              </Link>
            </Stack>
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Typography variant="subtitle2" sx={{ color: '#FBF9F5', fontWeight: 700, mb: 1.5 }}>
              Instituição e Pesquisa
            </Typography>
            <Typography variant="body2" sx={{ color: '#D5BDA7', mb: 1.5, lineHeight: 1.7 }}>
              IFBA – Campus Camaçari
              <br />
              Loteamento Espaço Alfa s/n, Tv. Limoeiro
              <br />
              Camaçari – BA, 42808-590
            </Typography>
            <Stack direction="row" spacing={2}>
              <Link
                href="https://portal.ifba.edu.br/prpgi"
                target="_blank"
                rel="noopener noreferrer"
                color="#FBC02D"
                underline="hover"
                variant="body2"
                fontWeight={600}
              >
                PRPGI / IFBA
              </Link>
              <Link
                href="http://dgp.cnpq.br/dgp/espelhogrupo/300704"
                target="_blank"
                rel="noopener noreferrer"
                color="#FBC02D"
                underline="hover"
                variant="body2"
                fontWeight={600}
              >
                Grupo Mosaico (CNPq)
              </Link>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, borderColor: 'rgba(213, 189, 167, 0.22)' }} />

        <Typography variant="caption" display="block" textAlign="center" sx={{ color: '#D5BDA7' }}>
          Copyright © 2022–{new Date().getFullYear()} Grupo de Pesquisa Mosaico · IFBA Campus Camaçari · Projeto Open Source
        </Typography>
      </Container>
    </Box>
  );
};
