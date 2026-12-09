#include <cstdio>
int n,d; char s[32];
void bt(int i,int open,int depth){ if(i==2*n){ puts(s); return; }
 if(open<n && depth<d){ s[i]='('; bt(i+1,open+1,depth+1);} if(depth>0){ s[i]=')'; bt(i+1,open,depth-1);} }
int main(){ scanf("%d %d",&n,&d); s[2*n]=0; bt(0,0,0); }
