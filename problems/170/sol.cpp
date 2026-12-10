#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<int>f(n+1,0);for(int i=0;i<n;i++){int x;scanf("%d",&x);f[x]++;}int d=0,m=0;for(int i=1;i<=n;i++){if(f[i]==2)d=i;if(!f[i])m=i;}printf("%d %d\n",d,m);}
