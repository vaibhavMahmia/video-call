import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css'
import { AppLayout } from './components/layout/AppLayout';
import { Home } from './pages/Home';
import { SocketProvider } from './providers/Socket';
import { Room } from './pages/Room';
import { PeerProvider } from './providers/Peer';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout/>,
    errorElement: <h2>Error</h2>,
    children: [
      {
        path: '/',
        element: <Home/>
      },
      {
        path: '/room/:roomId',
        element: <Room/>
      }
    ]
  }
]);

export const App = () => <SocketProvider>
  <PeerProvider>
    <RouterProvider router={router} />
  </PeerProvider>
</SocketProvider>;