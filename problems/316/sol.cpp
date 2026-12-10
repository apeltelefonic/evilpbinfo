#include <cstdio>
#include <cstring>
#include <string>
typedef long long ll;std::string S;ll memo[20][11][2][2];bool vis[20][11][2][2];
ll go(int pos,int prev,bool tight,bool started){if(pos==(int)S.size())return 1;ll&m=memo[pos][prev][tight][started];if(vis[pos][prev][tight][started])return m;vis[pos][prev][tight][started]=1;
int lim=tight?S[pos]-'0':9;ll r=0;for(int d=0;d<=lim;d++){bool ns=started||d;if(started&&d==prev)continue;r+=go(pos+1,ns?d:10,tight&&d==lim,ns);}return m=r;}
ll cnt(ll x){if(x<0)return 0;S=std::to_string(x);memset(vis,0,sizeof vis);return go(0,10,true,false);}
int main(){ll a,b;scanf("%lld %lld",&a,&b);printf("%lld\n",cnt(b)-cnt(a-1));}
