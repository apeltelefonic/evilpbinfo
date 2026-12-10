#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<int>p(n+1);std::vector<char>v(n+1,0);for(int i=1;i<=n;i++)scanf("%d",&p[i]);int cy=0;
for(int i=1;i<=n;i++)if(!v[i]){cy++;for(int j=i;!v[j];j=p[j])v[j]=1;}printf("%d\n",n-cy);}
