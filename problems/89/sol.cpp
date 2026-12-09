#include <cstdio>
int n,k; char s[16];
void bt(int i){ if(i==n){ puts(s); return; } for(int c=0;c<k;c++){ char ch='a'+c; if(i&&s[i-1]==ch) continue; s[i]=ch; bt(i+1);} }
int main(){ scanf("%d %d",&n,&k); s[n]=0; bt(0); }
