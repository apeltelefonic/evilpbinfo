#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
static char B[1<<16];int bl=0,bp=0;int gc(){if(bp==bl){bl=fread(B,1,sizeof B,stdin);bp=0;if(bl<=0)return -1;}return B[bp++];} bool rd(ll&x){int c=gc();while(c!=-1&&c!=45&&(c<48||c>57))c=gc();if(c==-1)return 0;bool n=c==45;if(n)c=gc();x=0;while(c>=48&&c<=57){x=x*10+c-48;c=gc();}if(n)x=-x;return 1;} int main(){ll x,p=-1;int c=0,b=0;while(rd(x)&&x){c=(x>p&&p>=0)?c+1:1;b=max(b,c);p=x;}cout<<b<<"\n";}
