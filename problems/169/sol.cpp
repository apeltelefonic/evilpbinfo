#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<char>f(1000001,0);int ans=-1;for(int i=0;i<n;i++){int x;scanf("%d",&x);if(ans<0){if(f[x])ans=x;f[x]=1;}}printf("%d\n",ans);}
