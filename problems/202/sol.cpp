#include <cstdio>
#include <vector>
typedef long long ll;typedef std::vector<std::vector<ll>> Mat;const ll MOD=1000000007;int n;
Mat mul(const Mat&a,const Mat&b){Mat c(n,std::vector<ll>(n,0));for(int i=0;i<n;i++)for(int k=0;k<n;k++)if(a[i][k])for(int j=0;j<n;j++)c[i][j]=(c[i][j]+a[i][k]*b[k][j])%MOD;return c;}
int main(){int m;ll k;scanf("%d %d %lld",&n,&m,&k);Mat a(n,std::vector<ll>(n,0)),r(n,std::vector<ll>(n,0));for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);a[x-1][y-1]=1;}
for(int i=0;i<n;i++)r[i][i]=1;while(k){if(k&1)r=mul(r,a);a=mul(a,a);k>>=1;}printf("%lld\n",r[0][n-1]);}
