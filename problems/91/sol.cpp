#include <cstdio>
int n,ok[16]; long long cnt=0; char s[20];
void bt(int r,int col,int d1,int d2){ if(r==n){cnt++;return;} int av=ok[r]&~(col|d1|d2)&((1<<n)-1);
 while(av){ int b=av&-av; av-=b; bt(r+1,col|b,((d1|b)<<1),((d2|b)>>1)); } }
int main(){ scanf("%d",&n); for(int i=0;i<n;i++){ scanf("%s",s); for(int j=0;j<n;j++) if(s[j]=='.') ok[i]|=1<<j; } bt(0,0,0,0); printf("%lld\n",cnt); }
