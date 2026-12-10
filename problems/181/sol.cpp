#include <cstdio>
#include <vector>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>a(n,std::vector<int>(m));std::vector<int>mn(n,2000000000),mx(m,-2000000000);
for(int i=0;i<n;i++)for(int j=0;j<m;j++){scanf("%d",&a[i][j]);if(a[i][j]<mn[i])mn[i]=a[i][j];if(a[i][j]>mx[j])mx[j]=a[i][j];}
int c=0;for(int i=0;i<n;i++)for(int j=0;j<m;j++)if(a[i][j]==mn[i]&&a[i][j]==mx[j])c++;printf("%d\n",c);}
