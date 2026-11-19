import React from 'react';
import './shared/styles/style.css';
import './App.css';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import { MenuLateral } from './shared/components/menu-lateral/Menu';
import {
  AppThemeProvider,
  AuthProvider,
  DrawerProvider,
  FichaPlanejamentoProvider,
} from './shared/contexts';

export const App = () => {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <FichaPlanejamentoProvider>
          <DrawerProvider>
            <BrowserRouter>
              <MenuLateral>
                <AppRoutes />
              </MenuLateral>
            </BrowserRouter>
          </DrawerProvider>
        </FichaPlanejamentoProvider>
      </AuthProvider>
    </AppThemeProvider>
  );
};
