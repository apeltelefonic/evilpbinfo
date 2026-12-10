#include <cstdio>
#include <cstring>
char s[1005];
bool pal(int i,int j){if(i>=j)return true;return s[i]==s[j]&&pal(i+1,j-1);}
int main(){int q;scanf("%d",&q);while(q--){scanf("%s",s);puts(pal(0,strlen(s)-1)?"DA":"NU");}}
