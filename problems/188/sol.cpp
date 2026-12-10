#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>a(n,std::vector<int>(m));for(auto&r:a)for(auto&x:r)scanf("%d",&x);int c=0,di[]={-1,1,0,0},dj[]={0,0,-1,1};
for(int i=0;i<n;i++)for(int j=0;j<m;j++){bool ok=true;for(int d=0;d<4;d++){int x=i+di[d],y=j+dj[d];if(x>=0&&y>=0&&x<n&&y<m&&a[x][y]>=a[i][j])ok=false;}if(ok)c++;}printf("%d\n",c);}
