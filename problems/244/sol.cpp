#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<char>h(n+1,0);for(int i=1;i<=n;i++){int t;scanf("%d",&t);if(t)h[t]=1;}int c=0;for(int i=1;i<=n;i++)c+=!h[i];printf("%d\n",c);for(int i=1;i<=n;i++)if(!h[i])printf("%d ",i);puts("");}
