#include <cstdio>
int main(){int n,m;scanf("%d %d",&n,&m);int best=0,bl=0;for(int i=1;i<=n;i++){int z=0;for(int j=0;j<m;j++){int x;scanf("%d",&x);if(!x)z++;}if(z>best){best=z;bl=i;}}printf("%d\n",bl);}
