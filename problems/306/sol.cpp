#include <cstdio>
#include <cstring>
#include <vector>
#include <algorithm>
typedef unsigned long long u;const u MOD=(1ULL<<61)-1;
u mulm(u a,u b){__uint128_t c=(__uint128_t)a*b;u x=(u)(c&MOD)+(u)(c>>61);if(x>=MOD)x-=MOD;return x;}
static char s[200005];
int main(){int k;scanf("%d %s",&k,s);int n=strlen(s);const u B=911382323ULL;std::vector<u>h(n+1,0),pw(n+1,1);for(int i=0;i<n;i++){h[i+1]=(mulm(h[i],B)+(u)s[i])%MOD;pw[i+1]=mulm(pw[i],B);}
std::vector<std::pair<u,u>>v;const u B2=1000003ULL;std::vector<u>g(n+1,0),pw2(n+1,1);for(int i=0;i<n;i++){g[i+1]=(mulm(g[i],B2)+(u)s[i]*7+3)%MOD;pw2[i+1]=mulm(pw2[i],B2);}
for(int i=0;i+k<=n;i++){u a=(h[i+k]+MOD-mulm(h[i],pw[k]))%MOD,b=(g[i+k]+MOD-mulm(g[i],pw2[k]))%MOD;v.push_back({a,b});}std::sort(v.begin(),v.end());printf("%d\n",(int)(std::unique(v.begin(),v.end())-v.begin()));}
