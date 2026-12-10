#include <cstdio>
#include <vector>
typedef long long ll;const ll M=1000000007;std::vector<ll>F,IF;
ll pw(ll b,ll e){ll r=1;b%=M;while(e){if(e&1)r=r*b%M;b=b*b%M;e>>=1;}return r;}
void prep(int n){F.assign(n+1,1);IF.assign(n+1,1);for(int i=1;i<=n;i++)F[i]=F[i-1]*i%M;IF[n]=pw(F[n],M-2);for(int i=n;i>0;i--)IF[i-1]=IF[i]*i%M;}
ll C(int n,int k){if(k<0||k>n)return 0;return F[n]*IF[k]%M*IF[n-k]%M;}

int main(){prep(2000000);int q;scanf("%d",&q);while(q--){int n;scanf("%d",&n);printf("%lld ",C(2*n,n)*pw(n+1,M-2)%M);}puts("");}
