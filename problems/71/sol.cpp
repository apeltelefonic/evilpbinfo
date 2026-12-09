#include <cstdio>
#include <cstring>
typedef long long ll;const ll M=666013;
struct Mt{ll a[3][3];};
Mt mul(const Mt&x,const Mt&y){Mt r;memset(r.a,0,sizeof r.a);for(int i=0;i<3;i++)for(int k=0;k<3;k++)for(int j=0;j<3;j++)r.a[i][j]=(r.a[i][j]+x.a[i][k]*y.a[k][j])%M;return r;}
int main(){int q;scanf("%d",&q);while(q--){ll n;scanf("%lld",&n);if(n<=3){printf("%d\n",n==3?2:1);continue;}
Mt b={{{1,1,1},{1,0,0},{0,1,0}}},r={{{1,0,0},{0,1,0},{0,0,1}}};ll e=n-3;while(e){if(e&1)r=mul(r,b);b=mul(b,b);e>>=1;}
printf("%lld\n",(r.a[0][0]*2+r.a[0][1]*1+r.a[0][2]*1)%M);}}
