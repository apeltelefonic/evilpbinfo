#include <bits/stdc++.h>
using namespace std;

int g[81];mt19937 rng;
static int bx(int i){return i/27*3+i%9/3;}
bool ok(int i,int d){for(int k=0;k<81;k++)if(g[k]==d&&(k/9==i/9||k%9==i%9||bx(k)==bx(i)))return false;return true;}
bool fill(int i){if(i==81)return true;if(g[i])return fill(i+1);int d[9];iota(d,d+9,1);shuffle(d,d+9,rng);for(int x:d)if(ok(i,x)){g[i]=x;if(fill(i+1))return true;g[i]=0;}return false;}
int cnt;void count(){if(cnt>1)return;int best=-1,bc=10;for(int i=0;i<81;i++)if(!g[i]){int c=0;for(int d=1;d<=9;d++)c+=ok(i,d);if(c<bc){bc=c;best=i;}}if(best<0){cnt++;return;}
for(int d=1;d<=9&&cnt<2;d++)if(ok(best,d)){g[best]=d;count();g[best]=0;}}
int main(int c,char**v){int t=atoi(v[1]);rng.seed(t*457+11);fill(0);int keep[]={0,32,45,40,35,30,28,26,24,22,17};
vector<int>idx(81);iota(idx.begin(),idx.end(),0);shuffle(idx.begin(),idx.end(),rng);int clues=81;
for(int i:idx){if(clues<=keep[t])break;int s=g[i];g[i]=0;cnt=0;count();if(cnt!=1)g[i]=s;else clues--;}
for(int i=0;i<9;i++){for(int j=0;j<9;j++)printf("%d ",g[i*9+j]);puts("");}}
